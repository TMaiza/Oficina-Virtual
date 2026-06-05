# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_06_05_215303) do
  create_table "borrador_contratos", force: :cascade do |t|
    t.integer "caso_compraventa_id", null: false
    t.text "contenido_previo"
    t.text "contenido_texto"
    t.datetime "created_at", null: false
    t.string "tipo_contrato"
    t.integer "ultima_modificacion_por_id"
    t.datetime "updated_at", null: false
    t.boolean "visado_abogado_comprador", default: false
    t.boolean "visado_abogado_vendedor", default: false
    t.index ["caso_compraventa_id"], name: "index_borrador_contratos_on_caso_compraventa_id"
  end

  create_table "casos_compraventa", force: :cascade do |t|
    t.integer "abogado_comprador_id"
    t.integer "abogado_vendedor_id"
    t.integer "comprador_id"
    t.string "comuna_propiedad"
    t.integer "corredor_id"
    t.datetime "created_at", null: false
    t.string "direccion_propiedad"
    t.string "estado_actual", default: "Etapa 1: Preparación y Captación"
    t.integer "porcentaje_avance", default: 0
    t.datetime "updated_at", null: false
    t.integer "vendedor_id"
  end

  create_table "comentarios", force: :cascade do |t|
    t.string "autor"
    t.datetime "created_at", null: false
    t.integer "hito_caso_id", null: false
    t.text "texto"
    t.datetime "updated_at", null: false
    t.index ["hito_caso_id"], name: "index_comentarios_on_hito_caso_id"
  end

  create_table "documentos", force: :cascade do |t|
    t.integer "caso_compraventa_id", null: false
    t.datetime "created_at", null: false
    t.integer "hito_caso_id"
    t.string "nombre_archivo"
    t.integer "subido_por_id"
    t.datetime "updated_at", null: false
    t.string "url_archivo"
    t.index ["caso_compraventa_id"], name: "index_documentos_on_caso_compraventa_id"
    t.index ["hito_caso_id"], name: "index_documentos_on_hito_caso_id"
  end

  create_table "hito_casos", force: :cascade do |t|
    t.integer "actualizado_por"
    t.integer "caso_compraventa_id", null: false
    t.boolean "completado", default: false
    t.datetime "created_at", null: false
    t.datetime "fecha_completado"
    t.integer "hito_estandar_id", null: false
    t.datetime "updated_at", null: false
    t.index ["caso_compraventa_id"], name: "index_hito_casos_on_caso_compraventa_id"
    t.index ["hito_estandar_id"], name: "index_hito_casos_on_hito_estandar_id"
  end

  create_table "hito_estandars", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "nombre_etapa"
    t.string "nombre_paso"
    t.integer "num_etapa"
    t.integer "orden_secuencial"
    t.string "rol_responsable"
    t.datetime "updated_at", null: false
    t.index ["orden_secuencial"], name: "index_hito_estandars_on_orden_secuencial", unique: true
  end

  create_table "notificaciones", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.boolean "leida", default: false, null: false
    t.text "mensaje", null: false
    t.datetime "updated_at", null: false
    t.integer "user_id", null: false
    t.index ["user_id"], name: "index_notificaciones_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "correo"
    t.datetime "created_at", null: false
    t.string "nombre_apellidos"
    t.string "password_digest"
    t.string "rol"
    t.string "rut"
    t.string "telefono"
    t.datetime "updated_at", null: false
    t.index ["correo"], name: "index_users_on_correo", unique: true
    t.index ["rut"], name: "index_users_on_rut", unique: true
  end

  add_foreign_key "borrador_contratos", "casos_compraventa"
  add_foreign_key "comentarios", "hito_casos"
  add_foreign_key "documentos", "casos_compraventa"
  add_foreign_key "documentos", "hito_casos"
  add_foreign_key "hito_casos", "casos_compraventa"
  add_foreign_key "hito_casos", "hito_estandars"
  add_foreign_key "notificaciones", "users"
end
