class CreateComentarios < ActiveRecord::Migration[8.1]
  def change
    create_table :comentarios do |t|
      t.references :hito_caso, null: false, foreign_key: true
      t.string :autor
      t.text :texto

      t.timestamps
    end
  end
end
