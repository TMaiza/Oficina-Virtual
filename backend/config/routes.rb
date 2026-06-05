Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    post 'auth/login', to: 'auth#login'
    get 'auth/profile', to: 'auth#profile'
    post 'casos/clear_all', to: 'casos_compraventa#clear_all'


    resources :casos, controller: 'casos_compraventa', only: [:index, :show, :create] do
      resources :hitos, controller: 'hitos_caso', only: [:index]
      resources :documentos, only: [:index, :create]
      resources :contratos, controller: 'borradores_contratos', only: [:index] do
        post 'generar_ia', on: :collection
      end
    end

    resources :documentos, only: [:destroy]

    resources :hitos_caso, only: [:update] do
      post 'comentarios', to: 'comentarios#create'
    end

    resources :contratos, controller: 'borradores_contratos', only: [:update] do
      post 'visar', on: :member
    end

    resources :notificaciones, only: [:index] do
      post 'leer', on: :member
    end
  end
end
