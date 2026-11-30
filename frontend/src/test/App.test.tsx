import { Provider } from 'react-redux'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { store } from '../app/store/store'
import App from '../App'

describe('App', () => {
  it('should render the application title', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    )

    expect(
      screen.getByRole('heading', {
        name: /AI Code Review Assistant/i,
      }),
    ).toBeInTheDocument()
  })
})
