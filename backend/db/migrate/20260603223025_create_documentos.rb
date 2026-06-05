class CreateDocumentos < ActiveRecord::Migration[8.1]
  def change
    create_table :documentos do |t|
      t.references :caso_compraventa, null: false, foreign_key: true
      t.references :hito_caso, null: true, foreign_key: true
      t.string :url_archivo
      t.integer :subido_por_id
      t.string :nombre_archivo

      t.timestamps
    end
  end
end
