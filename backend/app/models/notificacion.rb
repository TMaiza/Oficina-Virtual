class Notificacion < ApplicationRecord
  self.table_name = "notificaciones"

  belongs_to :user

  validates :mensaje, presence: true
end
