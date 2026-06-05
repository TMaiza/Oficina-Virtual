class Api::ComentariosController < ApplicationController
  def create
    hito = HitoCaso.find(params[:hito_caso_id] || params[:hitos_caso_id])
    caso = hito.caso_compraventa

    # Validate access
    unless caso_accessible?(caso)
      return render json: { error: 'No autorizado' }, status: :forbidden
    end

    comentario = hito.comentarios.new(
      autor: current_user.nombre_apellidos,
      texto: params[:texto]
    )

    if comentario.save
      render json: comentario, status: :created
    else
      render json: { errors: comentario.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def caso_accessible?(caso)
    caso.corredor_id == current_user.id || 
    caso.comprador_id == current_user.id || 
    caso.vendedor_id == current_user.id || 
    caso.abogado_comprador_id == current_user.id || 
    caso.abogado_vendedor_id == current_user.id
  end
end
