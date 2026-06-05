class BorradorContrato < ApplicationRecord
  belongs_to :caso_compraventa, class_name: 'CasoCompraventa', foreign_key: 'caso_compraventa_id'
  belongs_to :editor, class_name: 'User', foreign_key: 'ultima_modificacion_por_id', optional: true

  validates :tipo_contrato, presence: true, inclusion: { in: ['Promesa', 'Escritura'] }
end
