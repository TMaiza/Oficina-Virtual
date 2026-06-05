class HitoEstandar < ApplicationRecord
  validates :num_etapa, presence: true, inclusion: { in: 1..6 }
  validates :nombre_etapa, presence: true
  validates :nombre_paso, presence: true
  validates :orden_secuencial, presence: true, uniqueness: true

  has_many :hito_casos, dependent: :destroy

  def descripcion
    case orden_secuencial
    when 1 then "Documento que acredita que el vendedor es el actual propietario exclusivo del inmueble."
    when 2 then "Verifica que la propiedad esté libre de embargos, hipotecas o prohibiciones de venta."
    when 3 then "Copia del documento con el cual el vendedor adquirió originalmente la propiedad (ideal para rastrear los últimos 10 años)."
    when 4 then "Difusión comercial de la propiedad para encontrar compradores."
    when 5 then "Validación básica de la identidad de quienes van a firmar los contratos."
    when 6 then "Documento donde se formalizan las condiciones comerciales pactadas, precio y forma de pago."
    when 7 then "Contrato preparatorio que amarra la operación jurídica, fija los plazos de escrituración y define las multas por desistimiento."
    when 8 then "Firma física del contrato de promesa y custodia de los vales vista o cheques de garantía en la caja fuerte del notario."
    when 9 then "Evaluación del valor comercial del inmueble que exige el banco para aprobar el crédito hipotecario."
    when 10 then "Ratifica legalmente la dirección oficial de la propiedad para que coincida con el registro y las escrituras."
    when 11 then "Documento que asegura que la propiedad no está sujeta a planes de expropiación por ensanches viales u obras públicas."
    when 12 then "Señala el avalúo del terreno y construcciones, e indica si la propiedad paga contribuciones."
    when 13 then "Acredita que el inmueble se encuentra al día con el pago del impuesto territorial (contribuciones)."
    when 14 then "Acredita el estado civil del vendedor (o Informe de No Matrimonio) para determinar si requiere autorizaciones especiales para vender."
    when 15 then "Elaboración legal de la minuta de la escritura definitiva de compraventa una vez que los títulos son aprobados."
    when 16 then "Se firma la escritura definitiva, se emite el Formulario 2890 y se establecen las \"Instrucciones Notariales\" para el pago."
    when 17 then "Pago en la caja de la notaría por los derechos de escrituración e impuestos notariales."
    when 18 then "Hito legal donde el comprador se convierte jurídicamente en el dueño al registrarse la escritura en el Registro de Propiedad."
    when 19 then "Al estar la propiedad inscrita a nombre del comprador, el banco (o el notario en operaciones al contado) libera el dinero al vendedor y se firma el Acta de Entrega en el inmueble."
    else ""
    end
  end

  def institucion_digital
    case orden_secuencial
    when 1 then "Conservador de Bienes Raíces (CBRS). Se obtiene 100% en línea."
    when 2 then "CBRS. Trámite digital."
    when 3 then "CBRS o Archivo Judicial. Puede obtenerse en versión digitalizada."
    when 4 then "Portales inmobiliarios y sitio web del corredor (Digital)."
    when 5 then "Registro Civil (emisor original). Se envían en formato PDF (Digital)."
    when 6 then "Plataforma de la corredora. Puede ser un documento digital con firma electrónica simple."
    when 7 then "Despachos de los abogados. El borrador es digital."
    when 8 then "Notaría Pública. Trámite presencial."
    when 9 then "Tasador externo designado por el Banco. Emite un informe digital tras visita física."
    when 10 then "Dirección de Obras Municipales (DOM). Generalmente disponible online."
    when 11 then "Municipalidad (DOM) y SERVIU. Muchos municipios lo emiten digitalmente."
    when 12 then "Servicio de Impuestos Internos (SII). Se descarga digitalmente."
    when 13 then "Tesorería General de la República (TGR). Se obtiene digitalmente."
    when 14 then "Registro Civil. Trámite 100% en línea mediante ClaveÚnica."
    when 15 then "Despachos de los abogados. Archivo digital."
    when 16 then "Notaría. Trámite presencial."
    when 17 then "Notaría. Se puede pagar físicamente o por transferencia."
    when 18 then "Conservador de Bienes Raíces (CBRS). Se puede ingresar digitalmente si la notaría provee firma electrónica avanzada."
    when 19 then "Transferencia bancaria o retiro de vales vista en notaría; el acta de entrega puede ser digital, pero la recepción es in situ."
    else ""
    end
  end

  def costo
    case orden_secuencial
    when 1 then "Se puede pedir dentro de la \"Carpeta de estudio de títulos de 10 años\", que cuesta aprox. $13.500 CLP."
    when 2 then "Entre $5.000 y $8.000 CLP."
    when 3 then "Si se pide junto a la Carpeta de Títulos en el CBRS, el costo está incluido en los $13.500 CLP."
    when 4 then "No tiene costo legal asociado; los gastos de marketing son absorbidos por la comisión del corredor."
    when 5 then "Sin costo, salvo que el documento esté vencido y requiera renovación."
    when 6 then "Gratuito (aunque suele acompañarse del depósito de una seña o garantía)."
    when 7 then "Honorarios de mercado: $100.000 a $150.000 CLP por revisión."
    when 8 then "Arancel notarial estándar por autorización de firmas e instrumento privado."
    when 9 then "Arancel de tasación cobrado por la institución financiera (variable según el banco)."
    when 10 then "Está dentro del paquete de aranceles municipales (que acumulan en total unos $10.000 a $30.000 CLP)."
    when 11 then "Incluido en la estimación de aranceles municipales/fiscales ($10.000 a $30.000 CLP)."
    when 12 then "Gratuito."
    when 13 then "Gratuito en el portal web."
    when 14 then "Gratuito en línea."
    when 15 then "Cubierto en los honorarios pactados en la Etapa 3."
    when 16 then "Los aranceles por protocolizar y firmar la escritura van de $15.000 a $80.000 CLP."
    when 17 then "Ya contemplado en el rango de $15.000 a $80.000 CLP de la etapa anterior."
    when 18 then "Equivalente al 0,8% del precio de venta del inmueble."
    when 19 then "En esta etapa se suelen pagar los honorarios del corredor, que generalmente corresponden al 2% + IVA del valor de la propiedad por cada parte involucrada."
    else ""
    end
  end
end
