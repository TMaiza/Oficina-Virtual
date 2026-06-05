class CreateHitoCasos < ActiveRecord::Migration[8.1]
  def change
    create_table :hito_casos do |t|
      t.references :caso_compraventa, null: false, foreign_key: true
      t.references :hito_estandar, null: false, foreign_key: true
      t.boolean :completado, default: false
      t.datetime :fecha_completado
      t.integer :actualizado_por

      t.timestamps
    end
  end
end
