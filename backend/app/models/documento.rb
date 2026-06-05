class Documento < ApplicationRecord
  belongs_to :caso_compraventa, class_name: 'CasoCompraventa', foreign_key: 'caso_compraventa_id'
  belongs_to :hito_caso, class_name: 'HitoCaso', foreign_key: 'hito_caso_id', optional: true
  belongs_to :subidor, class_name: 'User', foreign_key: 'subido_por_id'

  validates :url_archivo, presence: true
  validates :nombre_archivo, presence: true

  after_create :marcar_hito_completado
  after_destroy :marcar_hito_incompleto

  def as_json(options = {})
    json = super(options)
    json['fecha_subida'] = created_at
    if subidor
      json['subido_por'] = {
        id: subidor.id,
        nombre_apellidos: subidor.nombre_apellidos,
        rol: subidor.rol
      }
    end
    json
  end

  private

  def marcar_hito_completado
    return unless hito_caso

    if hito_caso.hito_estandar.orden_secuencial == 5
      docs = Documento.where(hito_caso_id: hito_caso_id)
      roles_subidos = docs.joins(:subidor).pluck('users.rol').uniq
      has_comprador = roles_subidos.include?('Comprador')
      has_vendedor = roles_subidos.include?('Vendedor')
      
      unless has_comprador && has_vendedor
        return # Do not complete yet
      end
    end

    hito_caso.update!(
      completado: true,
      fecha_completado: Time.current,
      actualizador: subidor
    )
  end

  def marcar_hito_incompleto
    return unless hito_caso

    if hito_caso.hito_estandar.orden_secuencial == 5
      docs = Documento.where(hito_caso_id: hito_caso_id)
      roles_subidos = docs.joins(:subidor).pluck('users.rol').uniq
      has_comprador = roles_subidos.include?('Comprador')
      has_vendedor = roles_subidos.include?('Vendedor')
      
      unless has_comprador && has_vendedor
        hito_caso.update!(
          completado: false,
          fecha_completado: nil,
          actualizador: nil
        )
      end
    else
      if Documento.where(hito_caso_id: hito_caso_id).count == 0
        hito_caso.update!(
          completado: false,
          fecha_completado: nil,
          actualizador: nil
        )
      end
    end
  end
end
