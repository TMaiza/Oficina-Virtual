class Comentario < ApplicationRecord
  belongs_to :hito_caso
  def as_json(options = {})
    json = super(options)
    json['fecha'] = created_at
    json
  end
end
