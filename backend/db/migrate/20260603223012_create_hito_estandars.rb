class CreateHitoEstandars < ActiveRecord::Migration[8.1]
  def change
    create_table :hito_estandars do |t|
      t.integer :num_etapa
      t.string :nombre_etapa
      t.string :nombre_paso
      t.integer :orden_secuencial
      t.string :rol_responsable

      t.timestamps
    end
    add_index :hito_estandars, :orden_secuencial, unique: true
  end
end
