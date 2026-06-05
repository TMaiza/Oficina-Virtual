class Api::NotificacionesController < ApplicationController
  def index
    notificaciones = current_user.notificaciones.where(leida: false).order(created_at: :desc)
    render json: notificaciones
  end

  def leer
    notificacion = current_user.notificaciones.find(params[:id])
    if notificacion.update(leida: true)
      render json: { success: true }
    else
      render json: { errors: notificacion.errors.full_messages }, status: :unprocessable_entity
    end
  end
end
