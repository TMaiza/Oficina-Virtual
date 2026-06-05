class CreateCasosCompraventa < ActiveRecord::Migration[8.1]
  def change
    create_table :casos_compraventa do |t|
      t.string :direccion_propiedad
      t.string :comuna_propiedad
      t.integer :corredor_id
      t.integer :comprador_id
      t.integer :vendedor_id
      t.integer :abogado_comprador_id
      t.integer :abogado_vendedor_id
      t.integer :porcentaje_avance, default: 0
      t.string :estado_actual, default: 'Etapa 1: Preparación y Captación'

      t.timestamps
    end
  end
end
