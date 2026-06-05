class Api::CasosCompraventaController < ApplicationController
  skip_before_action :authenticate_user!, only: [:clear_all]

  def clear_all
    BorradorContrato.destroy_all
    Documento.destroy_all
    HitoCaso.destroy_all
    CasoCompraventa.destroy_all

    # Also clean files in public/mock_files
    begin
      mock_dir = Rails.root.join('public', 'mock_files')
      if Dir.exist?(mock_dir)
        FileUtils.rm_rf(Dir.glob("#{mock_dir}/*"))
      end
    rescue => err
      logger.error "Fallo al limpiar archivos: #{err.message}"
    end

    render json: { success: true, message: 'Todos los casos y documentos fueron eliminados correctamente.' }
  end

  def index

    casos = if current_user.rol == 'Corredor'
              CasoCompraventa.where(corredor_id: current_user.id)
            else
              CasoCompraventa.where(
                "comprador_id = ? OR vendedor_id = ? OR abogado_comprador_id = ? OR abogado_vendedor_id = ?",
                current_user.id, current_user.id, current_user.id, current_user.id
              )
            end
    render json: casos.as_json(include_relations)
  end

  def show
    caso = CasoCompraventa.find(params[:id])
    # Validate access
    if caso.corredor_id == current_user.id || 
       caso.comprador_id == current_user.id || 
       caso.vendedor_id == current_user.id || 
       caso.abogado_comprador_id == current_user.id || 
       caso.abogado_vendedor_id == current_user.id

      render json: caso.as_json(include_relations)
    else
      render json: { error: 'No autorizado' }, status: :forbidden
    end
  end

  def create
    unless current_user.rol == 'Corredor'
      return render json: { error: 'Solo los corredores pueden crear casos' }, status: :forbidden
    end

    begin
      # Find or mock create users by RUT/email
      comprador = find_or_mock_user(params[:comprador_rut], params[:comprador_correo], 'Comprador')
      vendedor = find_or_mock_user(params[:vendedor_rut], params[:vendedor_correo], 'Vendedor')
      abg_comprador = find_or_mock_user(params[:abogado_comprador_rut], nil, 'Abogado Comprador')
      abg_vendedor = find_or_mock_user(params[:abogado_vendedor_rut], nil, 'Abogado Vendedor')

      caso = CasoCompraventa.new(
        direccion_propiedad: params[:direccion_propiedad],
        comuna_propiedad: params[:comuna_propiedad],
        corredor: current_user,
        comprador: comprador,
        vendedor: vendedor,
        abogado_comprador: abg_comprador,
        abogado_vendedor: abg_vendedor
      )

      if caso.save
        render json: caso.as_json(include_relations), status: :created
      else
        render json: { errors: caso.errors.full_messages }, status: :unprocessable_entity
      end
    rescue ActiveRecord::RecordInvalid => e
      render json: { errors: [e.message] }, status: :unprocessable_entity
    rescue => e
      render json: { errors: [e.message] }, status: :internal_server_error
    end
  end

  private

  def include_relations
    {
      include: {
        corredor: { only: [:id, :nombre_apellidos, :correo, :telefono, :rol] },
        comprador: { only: [:id, :nombre_apellidos, :correo, :telefono, :rol] },
        vendedor: { only: [:id, :nombre_apellidos, :correo, :telefono, :rol] },
        abogado_comprador: { only: [:id, :nombre_apellidos, :correo, :telefono, :rol] },
        abogado_vendedor: { only: [:id, :nombre_apellidos, :correo, :telefono, :rol] }
      }
    }
  end

  def find_or_mock_user(rut, correo, rol)
    return nil if rut.blank?
    user = User.find_by(rut: rut)
    return user if user

    # Create a quick dummy user for mock purposes if it doesn't exist
    nombre = case rol
             when 'Comprador' then "Comprador #{rut}"
             when 'Vendedor' then "Vendedor #{rut}"
             when 'Abogado Comprador' then "Abg. Comprador #{rut}"
             when 'Abogado Vendedor' then "Abg. Vendedor #{rut}"
             end
    
    base_email = correo.presence || "#{rol.downcase.gsub(' ', '_')}@test.com"
    
    # Ensure email uniqueness if already taken by another user in the database
    email = base_email
    if User.exists?(correo: email)
      if email.include?('@')
        local, domain = email.split('@', 2)
        clean_rut = rut.gsub(/[^a-zA-Z0-9]/, '').downcase
        email = "#{local}+#{clean_rut}@#{domain}"
      else
        email = "#{email}_#{rut.gsub(/[^a-zA-Z0-9]/, '').downcase}"
      end
    end

    # Double check in case of collision
    counter = 1
    original_generated_email = email
    while User.exists?(correo: email)
      if original_generated_email.include?('@')
        local, domain = original_generated_email.split('@', 2)
        email = "#{local}_#{counter}@#{domain}"
      else
        email = "#{original_generated_email}_#{counter}"
      end
      counter += 1
    end

    User.create!(
      rut: rut,
      nombre_apellidos: nombre,
      correo: email,
      rol: rol,
      telefono: '+56 9 0000 0000',
      password: 'password'
    )
  end

end
