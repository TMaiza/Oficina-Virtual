class AddContenidoPrevioToBorradorContratos < ActiveRecord::Migration[8.1]
  def change
    add_column :borrador_contratos, :contenido_previo, :text
  end
end
