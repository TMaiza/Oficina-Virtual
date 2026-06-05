class Api::HitosCasoController < ApplicationController
  def index
    caso = CasoCompraventa.find(params[:caso_id])
    # Validate access
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    hitos = caso.hito_casos.joins(:hito_estandar)
                .order('hito_estandars.orden_secuencial ASC')
    
    render json: hitos.as_json(
      include: {
        hito_estandar: { only: [:num_etapa, :nombre_etapa, :nombre_paso, :orden_secuencial, :rol_responsable] },
        comentarios: { only: [:id, :autor, :texto, :created_at] }
      }
    )
  end

  def update
    hito = HitoCaso.find(params[:id])
    caso = hito.caso_compraventa
    
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    # Check responsibility for security (except Corredor who can complete any hito)
    responsable = hito.hito_estandar.rol_responsable
    unless current_user.rol == 'Corredor' || 
           responsable == 'Todos' || 
           responsable == current_user.rol ||
           responsable.to_s.include?(current_user.rol) ||
           (current_user.rol.start_with?('Abogado') && responsable == 'Abogados')
      
      return render json: { error: 'No eres el responsable asignado para este hito' }, status: :forbidden
    end

    completado = ActiveModel::Type::Boolean.new.cast(params[:completado])
    
    if hito.update(
      completado: completado,
      fecha_completado: completado ? Time.current : nil,
      actualizador: completado ? current_user : nil
    )
      render json: hito.as_json(include: { hito_estandar: {} })
    else
      render json: { errors: hito.errors.full_messages }, status: :unprocessable_entity
    end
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
