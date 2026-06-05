class CasoCompraventa < ApplicationRecord
  # Associations
  belongs_to :corredor, class_name: 'User', foreign_key: 'corredor_id'
  belongs_to :comprador, class_name: 'User', foreign_key: 'comprador_id'
  belongs_to :vendedor, class_name: 'User', foreign_key: 'vendedor_id'
  belongs_to :abogado_comprador, class_name: 'User', foreign_key: 'abogado_comprador_id'
  belongs_to :abogado_vendedor, class_name: 'User', foreign_key: 'abogado_vendedor_id'

  has_many :hito_casos, class_name: 'HitoCaso', foreign_key: 'caso_compraventa_id', dependent: :destroy
  has_many :documentos, class_name: 'Documento', foreign_key: 'caso_compraventa_id', dependent: :destroy
  has_many :borrador_contratos, class_name: 'BorradorContrato', foreign_key: 'caso_compraventa_id', dependent: :destroy

  # Validations
  validates :direccion_propiedad, presence: true
  validates :comuna_propiedad, presence: true

  # Callbacks
  after_create :inicializar_caso

  # Recalculate percentage and stage based on completed hitos
  def recalcular_avance!
    hitos = hito_casos.joins(:hito_estandar).order('hito_estandars.orden_secuencial ASC')
    total_hitos = hitos.count
    return if total_hitos.zero?

    completados = hitos.where(completado: true).count
    nuevo_porcentaje = ((completados.to_f / total_hitos) * 100).round

    # Find first incomplete hito to determine current stage
    primer_incompleto = hitos.find_by(completado: false)
    nuevo_estado = if primer_incompleto
                     "Etapa #{primer_incompleto.hito_estandar.num_etapa}: #{primer_incompleto.hito_estandar.nombre_etapa}"
                   else
                     "Transacción Completada"
                   end

    update_columns(porcentaje_avance: nuevo_porcentaje, estado_actual: nuevo_estado)
  end

  private

  def inicializar_caso
    # 1. Create the 19 default hitos from HitoEstandar
    HitoEstandar.order(orden_secuencial: :asc).each do |he|
      hito_casos.create!(
        hito_estandar: he,
        completado: false
      )
    end

    # 2. Create the blank contracts (Promesa and Escritura)
    borrador_contratos.create!(tipo_contrato: 'Promesa')
    borrador_contratos.create!(tipo_contrato: 'Escritura')
  end
end
