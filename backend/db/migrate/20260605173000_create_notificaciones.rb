class CreateNotificaciones < ActiveRecord::Migration[8.1]
  def change
    create_table :notificaciones do |t|
      t.references :user, null: false, foreign_key: true
      t.text :mensaje, null: false
      t.boolean :leida, default: false, null: false

      t.timestamps
    end
  end
end
