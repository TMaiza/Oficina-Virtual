class HitoCaso < ApplicationRecord
  belongs_to :caso_compraventa, class_name: 'CasoCompraventa', foreign_key: 'caso_compraventa_id'
  belongs_to :hito_estandar, class_name: 'HitoEstandar', foreign_key: 'hito_estandar_id'
  belongs_to :actualizador, class_name: 'User', foreign_key: 'actualizado_por', optional: true
  
  has_many :comentarios, class_name: 'Comentario', foreign_key: 'hito_caso_id', dependent: :destroy

  after_save :actualizar_caso_avance, if: :saved_change_to_completado?

  def as_json(options = {})
    json = super(options)
    if hito_estandar
      json['num_etapa'] = hito_estandar.num_etapa
      json['nombre_etapa'] = hito_estandar.nombre_etapa
      json['nombre_paso'] = hito_estandar.nombre_paso
      json['orden_secuencial'] = hito_estandar.orden_secuencial
      json['rol_responsable'] = hito_estandar.rol_responsable
      json['descripcion'] = hito_estandar.descripcion
      json['institucion_digital'] = hito_estandar.institucion_digital
      json['costo'] = hito_estandar.costo
    end
    json
  end

  private

  def actualizar_caso_avance
    caso_compraventa.recalcular_avance!
  end
end
