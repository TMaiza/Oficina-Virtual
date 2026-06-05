class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :rut
      t.string :nombre_apellidos
      t.string :rol
      t.string :correo
      t.string :telefono
      t.string :password_digest

      t.timestamps
    end
    add_index :users, :rut, unique: true
    add_index :users, :correo, unique: true
  end
end
