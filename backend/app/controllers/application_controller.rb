class ApplicationController < ActionController::API
  before_action :authenticate_user!

  def current_user
    @current_user ||= find_user_from_token
  end

  def authenticate_user!
    render json: { error: 'No autorizado' }, status: :unauthorized unless current_user
  end

  private

  def find_user_from_token
    auth_header = request.headers['Authorization']
    return nil if auth_header.blank?

    token = auth_header.split(' ').last
    return nil if token.blank?

    begin
      # In local MVP we use a simple Base64 encoding of user ID as token
      user_id = Base64.decode64(token)
      User.find_by(id: user_id)
    rescue
      nil
    end
  end
end
