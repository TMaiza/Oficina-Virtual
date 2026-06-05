class CreateBorradorContratos < ActiveRecord::Migration[8.1]
  def change
    create_table :borrador_contratos do |t|
      t.references :caso_compraventa, null: false, foreign_key: true
      t.string :tipo_contrato
      t.text :contenido_texto
      t.boolean :visado_abogado_comprador, default: false
      t.boolean :visado_abogado_vendedor, default: false
      t.integer :ultima_modificacion_por_id

      t.timestamps
    end
  end
end
