import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { acceptWorkspaceInvitation } from '../../services/workspaceService'
import { hasValidAuthToken } from '../../utils/authToken'
import useRequest from '../../hooks/useRequest'
import FormMessage from '../../Components/Form/FormMessage'
import './AcceptInviteScreen.css'

function AcceptInviteScreen() {
  /* Leemos workspace_id e invitation_token de la URL: /accept-invite?workspace_id=...&invitation_token=... */
  const [searchParams] = useSearchParams()
  const workspace_id = searchParams.get('workspace_id')
  const invitation_token = searchParams.get('invitation_token')

  const { loading, response, error, sendRequest } = useRequest()
  /* Guardamos si ya lanzamos la aceptacion para no repetirla en cada render */
  const [acceptance_started, setAcceptanceStarted] = useState(false)

  const navigate = useNavigate()
  const is_authenticated = hasValidAuthToken()
  const next_route = is_authenticated && workspace_id
    ? `/workspace/${workspace_id}`
    : '/login'

  useEffect(
    () => {
      if (workspace_id && invitation_token && !acceptance_started) {
        setAcceptanceStarted(true)
        sendRequest(() => acceptWorkspaceInvitation(workspace_id, invitation_token))
      }
    },
    [workspace_id, invitation_token, acceptance_started]
  )

  /* Si la invitacion se acepto correctamente, redirigimos automaticamente despues de 3 segundos */
  useEffect(
    () => {
      if (response && response.ok) {
        const redirect_timeout = setTimeout(
          () => {
            navigate(next_route, { replace: true })
          },
          3000
        )
        return () => clearTimeout(redirect_timeout)
      }
    },
    [response, navigate, next_route]
  )

  const has_params = Boolean(workspace_id && invitation_token)

  return (
    <main className='accept-invite-page'>
      <div className='accept-invite-card'>
        <img
          className='accept-invite-logo'
          alt='Slack'
          height='26'
          title='Slack'
          src='https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg'
        />
        <h1 className='accept-invite-title'>Invitación al espacio de trabajo</h1>

        {
          !has_params
          &&
          <FormMessage type='error'>
            El enlace de invitación está incompleto o no es válido
          </FormMessage>
        }

        {
          has_params
          &&
          loading
          &&
          <p className='accept-invite-message'>
            Estamos aceptando tu invitación, espera un momento...
          </p>
        }

        {
          error
          &&
          !loading
          &&
          <FormMessage type='error'>{error}</FormMessage>
        }

        {
          response
          &&
          response.ok
          &&
          !loading
          &&
          <>
            <FormMessage type='success'>
              Tu invitación fue aceptada correctamente
            </FormMessage>
            <p className='accept-invite-message'>
              {
                is_authenticated
                  ? 'Te redireccionaremos al espacio de trabajo...'
                  : 'Te redireccionaremos a la página de inicio de sesión...'
              }
            </p>
          </>
        }

        <p className='accept-invite-footer'>
          <Link to={next_route}>
            {is_authenticated ? 'Ir al espacio de trabajo' : 'Ir a iniciar sesión'}
          </Link>
        </p>
      </div>
    </main>
  )
}

export default AcceptInviteScreen
