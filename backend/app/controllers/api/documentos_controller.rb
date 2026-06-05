class Api::DocumentosController < ApplicationController
  def index
    caso = CasoCompraventa.find(params[:caso_id])
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    documentos = caso.documentos
    render json: documentos.as_json(include: { subidor: { only: [:id, :nombre_apellidos, :rol] } })
  end

  def create
    caso = CasoCompraventa.find(params[:caso_id])
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    nombre_original = params[:nombre] || 'documento.pdf'
    nombre_sanitizado = sanitize_filename(nombre_original)
    url = "http://localhost:3000/mock_files/#{nombre_sanitizado}"
    
    # Ensure local directory exists in public/mock_files and create dummy content
    begin
      mock_dir = Rails.root.join('public', 'mock_files')
      FileUtils.mkdir_p(mock_dir) unless Dir.exist?(mock_dir)
      
      file_path = mock_dir.join(nombre_sanitizado)
      if nombre_sanitizado.downcase.end_with?('.pdf')
        pdf_data = generate_minimal_pdf_content(
          nombre_original,
          current_user.nombre_apellidos,
          current_user.rol,
          caso.id,
          caso.direccion_propiedad,
          Time.current.to_s
        )
        File.binwrite(file_path, pdf_data)
      else
        File.write(file_path, "Archivo simulado: #{nombre_original}\nSubido por: #{current_user.nombre_apellidos} (#{current_user.rol})\nCaso ID: #{caso.id}\nDireccion: #{caso.direccion_propiedad}\nFecha: #{Time.current.to_s}")
      end
    rescue => err
      logger.error "Fallo al escribir archivo dummy en disco: #{err.message}"
    end

    documento = caso.documentos.new(
      hito_caso_id: params[:hito_caso_id],
      url_archivo: url,
      nombre_archivo: nombre_original,
      subidor: current_user
    )

    if documento.save
      render json: documento.as_json(include: { subidor: { only: [:id, :nombre_apellidos, :rol] } }), status: :created
    else
      render json: { errors: documento.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    documento = Documento.find(params[:id])
    
    # Check authorization: only Corredor or the user who uploaded the document can delete it
    unless current_user.rol == 'Corredor' || documento.subido_por_id == current_user.id
      return render json: { error: 'No autorizado para eliminar este documento' }, status: :forbidden
    end

    documento.destroy!
    render json: { message: 'Documento eliminado correctamente' }
  end

  private

  def caso_accessible?(caso)
    caso.corredor_id == current_user.id || 
    caso.comprador_id == current_user.id || 
    caso.vendedor_id == current_user.id || 
    caso.abogado_comprador_id == current_user.id || 
    caso.abogado_vendedor_id == current_user.id
  end

  def sanitize_filename(filename)
    return 'documento.pdf' if filename.blank?

    fn = File.basename(filename)
    
    # Remove accents using strict replacement for safety
    accents = {
      ['á', 'à', 'â', 'ä', 'ã'] => 'a',
      ['é', 'è', 'ê', 'ë'] => 'e',
      ['í', 'ì', 'î', 'ï'] => 'i',
      ['ó', 'ò', 'ô', 'ö', 'õ'] => 'o',
      ['ú', 'ù', 'û', 'ü'] => 'u',
      ['ñ'] => 'n',
      ['Á', 'À', 'Â', 'Ä', 'Ã'] => 'A',
      ['É', 'È', 'Ê', 'Ë'] => 'E',
      ['Í', 'Ì', 'Î', 'Ï'] => 'I',
      ['Ó', 'Ò', 'Ô', 'Ö', 'Õ'] => 'O',
      ['Ú', 'Ù', 'Û', 'Ü'] => 'U',
      ['Ñ'] => 'N'
    }
    accents.each do |ac, rep|
      ac.each do |c|
        fn = fn.gsub(c, rep)
      end
    end

    # Replace spaces and other non-alphanumeric/dot/dash characters with underscores
    fn = fn.gsub(/[^a-zA-Z0-9.\-_]/, '_')
    # Compact underscores
    fn = fn.gsub(/_+/, '_')
    fn.downcase
  end

  def generate_minimal_pdf_content(nombre_original, uploader_name, uploader_rol, caso_id, direccion, fecha)
    title = (nombre_original || '').gsub(/[()]/, '')
    subidor = "#{uploader_name} (#{uploader_rol})".gsub(/[()]/, '')
    caso = (caso_id.to_s || '').gsub(/[()]/, '')
    direccion = (direccion || '').gsub(/[()]/, '')
    fecha_str = (fecha || '').gsub(/[()]/, '')

    lines = [
      "Archivo simulado: #{title}",
      "Subido por: #{subidor}",
      "Caso ID: #{caso}",
      "Direccion: #{direccion}",
      "Fecha: #{fecha_str}"
    ]

    stream_content = "BT\n/F1 14 Tf\n70 700 Td\n20 TL\n"
    lines.each do |line|
      escaped_line = line.gsub(/\\/, '\\\\\\\\').gsub(/\(/, '\\(').gsub(/\)/, '\\)')
      stream_content += "(#{escaped_line}) Tj T*\n"
    end
    stream_content += "ET\n"

    catalog = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"
    pages = "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"
    page = "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
    font = "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    stream_obj = "5 0 obj\n<< /Length #{stream_content.bytesize} >>\nstream\n#{stream_content}endstream\nendobj\n"

    header = "%PDF-1.4\n"
    
    offset1 = header.bytesize
    offset2 = offset1 + catalog.bytesize
    offset3 = offset2 + pages.bytesize
    offset4 = offset3 + page.bytesize
    offset5 = offset4 + font.bytesize
    
    xref_pos = offset5 + stream_obj.bytesize
    
    xref = "xref\n0 6\n"
    xref += "0000000000 65535 f \n"
    xref += sprintf("%010d 00000 n \n", offset1)
    xref += sprintf("%010d 00000 n \n", offset2)
    xref += sprintf("%010d 00000 n \n", offset3)
    xref += sprintf("%010d 00000 n \n", offset4)
    xref += sprintf("%010d 00000 n \n", offset5)
    
    trailer = "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n#{xref_pos}\n%%EOF\n"
    
    header + catalog + pages + page + font + stream_obj + xref + trailer
  end
end

