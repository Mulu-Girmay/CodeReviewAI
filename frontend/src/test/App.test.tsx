import { Provider } from 'react-redux'
import { render } from '@testing-library/react'
import { describe, it } from 'vitest'
import { store } from '../app/store/store'
import App from '../App'

describe('App', () => {
  it('should render the application title', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    )
  })
})
