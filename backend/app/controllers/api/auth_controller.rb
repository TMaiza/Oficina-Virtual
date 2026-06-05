class Api::AuthController < ApplicationController
  skip_before_action :authenticate_user!, only: [:login]

  def login
    user = User.find_by(correo: params[:correo])
    if user&.authenticate(params[:password])
      token = Base64.strict_encode64(user.id.to_s)
      render json: { token: token, user: user_json(user) }
    else
      render json: { error: 'Credenciales inválidas' }, status: :unauthorized
    end
  end

  def profile
    render json: user_json(current_user)
  end

  private

  def user_json(user)
    {
      id: user.id,
      rut: user.rut,
      nombre_apellidos: user.nombre_apellidos,
      rol: user.rol,
      correo: user.correo,
      telefono: user.telefono
    }
  end
end
