class Api::BorradoresContratosController < ApplicationController
  def index
    caso = CasoCompraventa.find(params[:caso_id])
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    contratos = caso.borrador_contratos
    render json: contratos
  end

  def update
    contrato = BorradorContrato.find(params[:id])
    caso = contrato.caso_compraventa
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    texto_cambiado = contrato.contenido_texto != params[:contenido_texto]
    old_content = contrato.contenido_texto

    update_params = {
      contenido_texto: params[:contenido_texto],
      editor: current_user
    }
    update_params[:contenido_previo] = old_content if texto_cambiado

    if contrato.update(update_params)
      if texto_cambiado
        contrato.update!(visado_abogado_comprador: false, visado_abogado_vendedor: false)
        
        hito_secuencial = contrato.tipo_contrato == 'Promesa' ? 7 : 15
        hito = caso.hito_casos.joins(:hito_estandar).find_by(hito_estandars: { orden_secuencial: hito_secuencial })
        if hito
          # Eliminar el documento generado si se edita el borrador
          caso.documentos.where(hito_caso_id: hito.id).destroy_all

          if hito.completado
            hito.update!(
              completado: false,
              fecha_completado: nil,
              actualizador: current_user
            )
          end
        end
      end
      render json: contrato
    else
      render json: { errors: contrato.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def visar
    contrato = BorradorContrato.find(params[:id])
    caso = contrato.caso_compraventa
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    # Check if the user is an attorney
    unless current_user.rol == 'Abogado Comprador' || current_user.rol == 'Abogado Vendedor'
      return render json: { error: 'Solo los abogados asignados pueden visar contratos' }, status: :forbidden
    end

    if current_user.rol == 'Abogado Comprador'
      contrato.update!(visado_abogado_comprador: true)
      unless contrato.visado_abogado_vendedor
        abogado_destinatario = caso.abogado_vendedor
        if abogado_destinatario
          Notificacion.create!(
            user: abogado_destinatario,
            mensaje: "El Abogado Comprador ha visado el borrador de #{contrato.tipo_contrato} del caso #{caso.direccion_propiedad}. Es tu turno de revisarlo."
          )
        end
      end
    else
      contrato.update!(visado_abogado_vendedor: true)
      unless contrato.visado_abogado_comprador
        abogado_destinatario = caso.abogado_comprador
        if abogado_destinatario
          Notificacion.create!(
            user: abogado_destinatario,
            mensaje: "El Abogado Vendedor ha visado el borrador de #{contrato.tipo_contrato} del caso #{caso.direccion_propiedad}. Es tu turno de revisarlo."
          )
        end
      end
    end

    # Lógica: Si ambos abogados visaron, completa el hito correspondiente y genera el documento en la carpeta de títulos
    if contrato.visado_abogado_comprador && contrato.visado_abogado_vendedor
      hito_secuencial = contrato.tipo_contrato == 'Promesa' ? 7 : 15
      hito = caso.hito_casos.joins(:hito_estandar).find_by(hito_estandars: { orden_secuencial: hito_secuencial })
      if hito
        # Auto-generar documento en la carpeta de títulos
        nombre_doc = contrato.tipo_contrato == 'Promesa' ? 'Promesa de compraventa.pdf' : 'Escritura.pdf'
        unless caso.documentos.exists?(hito_caso_id: hito.id)
          Documento.create!(
            caso_compraventa: caso,
            hito_caso: hito,
            subidor: current_user,
            nombre_archivo: nombre_doc,
            url_archivo: '#'
          )
        end
        # Asegurar completado
        hito.update!(
          completado: true,
          fecha_completado: Time.current,
          actualizador: current_user
        )
      end
    end

    render json: contrato
  end

  def generar_ia
    caso = CasoCompraventa.find(params[:caso_id])
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    tipo = params[:tipo_contrato]
    contrato = caso.borrador_contratos.find_or_initialize_by(tipo_contrato: tipo)
    
    fecha_hoy = Time.current.strftime('%d de %B de %Y')
    
    texto = if tipo == 'Promesa'
              <<~TEXT
                CONTRATO DE PROMESA DE COMPRAVENTA
                
                En Santiago de Chile, a #{fecha_hoy}, comparecen:
                POR UNA PARTE, como Prometiente Vendedor: Don/Doña #{caso.vendedor.nombre_apellidos}, RUT #{caso.vendedor.rut}, domiciliado en #{caso.direccion_propiedad}, comuna de #{caso.comuna_propiedad}.
                POR OTRA PARTE, como Prometiente Comprador: Don/Doña #{caso.comprador.nombre_apellidos}, RUT #{caso.comprador.rut}, domiciliado para estos efectos en Santiago.
                Los comparecientes chilenos, mayores de edad, exponen y convienen lo siguiente:
                
                PRIMERO: Objeto. El prometiente vendedor promete vender, ceder y transferir a el prometiente comprador, quien promete comprar para sí, la propiedad ubicada en #{caso.direccion_propiedad}, comuna de #{caso.comuna_propiedad}.
                SEGUNDO: Precio. El precio de venta será de 8.000 Unidades de Fomento (UF) a pagarse al momento de la firma de la escritura de compraventa definitiva mediante vale vista bancario con instrucciones notariales.
                TERCERO: Plazo. La compraventa definitiva se otorgará dentro de un plazo de 60 días contados desde la firma de este instrumento.
                CUARTO: Multas. Las partes fijan como cláusula penal en caso de incumplimiento de la firma del contrato prometido, la cantidad equivalente al 10% del precio total de venta.
              TEXT
            else
              <<~TEXT
                ESCRITURA PÚBLICA DE COMPRAVENTA
                
                En Santiago de Chile, a #{fecha_hoy}, ante mí, Notario Público de la comuna de #{caso.comuna_propiedad}, comparecen:
                Don/Doña #{caso.vendedor.nombre_apellidos}, RUT #{caso.vendedor.rut}, como Vendedor;
                y Don/Doña #{caso.comprador.nombre_apellidos}, RUT #{caso.comprador.rut}, como Comprador.
                Los comparecientes, mayores de edad, exponen:
                
                PRIMERO: Compraventa. El vendedor vende, cede y transfiere a el comprador, quien compra para sí, el inmueble ubicado en #{caso.direccion_propiedad}, comuna de #{caso.comuna_propiedad}.
                SEGUNDO: Precio. El precio de la venta asciende a la cantidad equivalente a 8.000 Unidades de Fomento, el cual se cancela mediante vale vista bancario que queda en custodia del notario.
                TERCERO: Entrega. La entrega material de la propiedad se efectuará al momento de notificarse la inscripción de dominio vigente a nombre del comprador en el Conservador de Bienes Raíces de Santiago.
              TEXT
            end

    contrato.update!(
      contenido_texto: texto,
      visado_abogado_comprador: false,
      visado_abogado_vendedor: false,
      editor: current_user
    )

    render json: contrato
  end

  private

  def caso_accessible?(caso)
    caso.corredor_id == current_user.id || 
    caso.comprador_id == current_user.id || 
    caso.vendedor_id == current_user.id || 
    caso.abogado_comprador_id == current_user.id || 
    caso.abogado_vendedor_id == current_user.id
  end
end
