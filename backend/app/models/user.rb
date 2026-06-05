class User < ApplicationRecord
  has_secure_password

  validates :rut, presence: true, uniqueness: true
  validates :correo, presence: true, uniqueness: true
  validates :nombre_apellidos, presence: true
  validates :rol, presence: true, inclusion: { in: ['Corredor', 'Comprador', 'Vendedor', 'Abogado Comprador', 'Abogado Vendedor'] }

  # Relationships
  has_many :casos_como_corredor, class_name: 'CasoCompraventa', foreign_key: 'corredor_id'
  has_many :casos_como_comprador, class_name: 'CasoCompraventa', foreign_key: 'comprador_id'
  has_many :casos_como_vendedor, class_name: 'CasoCompraventa', foreign_key: 'vendedor_id'
  has_many :casos_como_abg_comprador, class_name: 'CasoCompraventa', foreign_key: 'abogado_comprador_id'
  has_many :casos_como_abg_vendedor, class_name: 'CasoCompraventa', foreign_key: 'abogado_vendedor_id'
  has_many :notificaciones, class_name: 'Notificacion', dependent: :destroy
end
