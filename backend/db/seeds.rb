puts "Cleaning database..."
BorradorContrato.destroy_all
Documento.destroy_all
HitoCaso.destroy_all
CasoCompraventa.destroy_all
HitoEstandar.destroy_all
User.destroy_all

puts "Creating Users..."
users = {}
[
  { rut: '11.111.111-1', nombre_apellidos: 'Tomás Valenzuela', rol: 'Corredor', correo: 'tomas@oficina.cl', telefono: '+56 9 1234 5678', password: 'password' },
  { rut: '22.222.222-2', nombre_apellidos: 'Diego Silva', rol: 'Comprador', correo: 'comprador@gmail.com', telefono: '+56 9 8765 4321', password: 'password' },
  { rut: '33.333.333-3', nombre_apellidos: 'Sandra Peña', rol: 'Vendedor', correo: 'vendedor@gmail.com', telefono: '+56 9 5555 4444', password: 'password' },
  { rut: '44.444.444-4', nombre_apellidos: 'Esteban Muñoz', rol: 'Abogado Comprador', correo: 'abogado_comprador@gmail.com', telefono: '+56 9 6666 7777', password: 'password' },
  { rut: '55.555.555-5', nombre_apellidos: 'Marta Rivas', rol: 'Abogado Vendedor', correo: 'abogado_vendedor@gmail.com', telefono: '+56 9 8888 9999', password: 'password' }
].each do |user_data|
  user = User.create!(user_data)
  users[user_data[:rol]] = user
  puts "Created #{user.rol}: #{user.nombre_apellidos}"
end

puts "Creating Hitos Estandar..."
hitos_data = [
  { num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Título de dominio vigente', orden_secuencial: 1, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Certificado de Gravámenes y Prohibiciones', orden_secuencial: 2, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Escritura de compraventa anterior', orden_secuencial: 3, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Publicación del inmueble', orden_secuencial: 4, rol_responsable: 'Corredor' },
  { num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Cédulas de identidad de ambas partes', orden_secuencial: 5, rol_responsable: 'Todos' },
  { num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Oferta de Compra', orden_secuencial: 6, rol_responsable: 'Comprador / Abogado Comprador' },
  { num_etapa: 3, nombre_etapa: 'Promesa de Compraventa', nombre_paso: 'Promesa de compraventa', orden_secuencial: 7, rol_responsable: 'Abogados' },
  { num_etapa: 3, nombre_etapa: 'Promesa de Compraventa', nombre_paso: 'Firma ante notaría', orden_secuencial: 8, rol_responsable: 'Todos' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Tasación (para otorgación de crédito)', orden_secuencial: 9, rol_responsable: 'Comprador / Abogado Comprador' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de número', orden_secuencial: 10, rol_responsable: 'Abogado Vendedor' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de No Expropiación', orden_secuencial: 11, rol_responsable: 'Abogado Vendedor' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado Avalúo Fiscal', orden_secuencial: 12, rol_responsable: 'Abogado Vendedor' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de Deuda', orden_secuencial: 13, rol_responsable: 'Abogado Vendedor' },
  { num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de Matrimonio/Viudez', orden_secuencial: 14, rol_responsable: 'Abogado Vendedor' },
  { num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Redacción de escritura', orden_secuencial: 15, rol_responsable: 'Abogados' },
  { num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Firma ante notaría', orden_secuencial: 16, rol_responsable: 'Todos' },
  { num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Pago gastos de escritura', orden_secuencial: 17, rol_responsable: 'Comprador / Abogado Comprador' },
  { num_etapa: 6, nombre_etapa: 'Inscripción en el CBRS y Entrega', nombre_paso: 'Inscripción en el CBRS', orden_secuencial: 18, rol_responsable: 'Abogado Comprador' },
  { num_etapa: 6, nombre_etapa: 'Inscripción en el CBRS y Entrega', nombre_paso: 'Liberación de fondos y entrega de llaves', orden_secuencial: 19, rol_responsable: 'Corredor' }
].each do |hito_data|
  HitoEstandar.create!(hito_data)
end
puts "Created #{HitoEstandar.count} master hitos."

# puts "Creating Caso de Prueba..."
# caso = CasoCompraventa.create!(
#   direccion_propiedad: 'Av. Vitacura 4500, depto 602',
#   comuna_propiedad: 'Vitacura',
#   corredor: users['Corredor'],
#   comprador: users['Comprador'],
#   vendedor: users['Vendedor'],
#   abogado_comprador: users['Abogado Comprador'],
#   abogado_vendedor: users['Abogado Vendedor']
# )
# 
# # El caso de prueba parte de 0% sin hitos completados, sin documentos subidos y con los borradores de contrato en blanco.
# 
# # Recalcular caso para asegurar que se registre el 0% inicial
# caso.recalcular_avance!
# 
# puts "Seeds successfully loaded! Avance del caso: #{caso.porcentaje_avance}%, Estado: #{caso.estado_actual}"

