import React from 'react'
import {mount} from 'enzyme'
import {MemoryRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import App from './App'

// Language: JavaScript
// filepath: src/App.test.js


const gamingVideosApiUrl = 'https://apis.ccbp.in/videos/gaming'
const homeVideosApiUrl = 'https://apis.ccbp.in/videos/all'

const setAuth = (isAuth = true) => {
  if (isAuth) {
    Cookies.set('jwt_token', 'test-token')
  } else {
    Cookies.remove('jwt_token')
  }
}

const renderWithRouter = (initialEntries = ['/'], isAuth = true) => {
  setAuth(isAuth)
  return mount(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  )
}

describe('App Routing and Authentication', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    Cookies.remove('jwt_token')
    global.fetch = jest.fn()
  })

  it('Test Case 1: unauthenticated /gaming redirects to Login', () => {
    const wrapper = renderWithRouter(['/gaming'], false)
    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.find('input[type="text"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
  })

  it('Test Case 2: authenticated /gaming shows Gaming Route', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Game 2', view_count: '200'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    expect(wrapper.find('[data-testid="loader"]').exists()).toBe(true)
    await Promise.resolve()
    wrapper.update()
    expect(wrapper.find('img[alt="video thumbnail"]').length).toBe(2)
    expect(wrapper.find('p').filterWhere(p => p.text() === 'Game 1').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === '100').exists()).toBe(true)
  })

  it('Test Case 3: Gaming loader during fetch', () => {
    global.fetch.mockImplementation(() => new Promise(() => {}))
    const wrapper = renderWithRouter(['/gaming'], true)
    expect(wrapper.find('[data-testid="loader"]').exists()).toBe(true)
  })

  it('Test Case 4: Gaming GET request made', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({videos: []}),
    })
    renderWithRouter(['/gaming'], true)
    expect(global.fetch).toHaveBeenCalledWith(gamingVideosApiUrl, expect.any(Object))
  })

  it('Test Case 5: Gaming thumbnails rendered', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Game 2', view_count: '200'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    await Promise.resolve()
    wrapper.update()
    expect(wrapper.find('img[alt="video thumbnail"]').at(0).prop('src')).toBe('thumb1.png')
    expect(wrapper.find('img[alt="video thumbnail"]').at(1).prop('src')).toBe('thumb2.png')
  })

  it('Test Case 6: Gaming titles rendered', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Game 2', view_count: '200'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    await Promise.resolve()
    wrapper.update()
    expect(wrapper.find('p').filterWhere(p => p.text() === 'Game 1').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === 'Game 2').exists()).toBe(true)
  })

  it('Test Case 7: Gaming view counts rendered', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Game 2', view_count: '200'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    await Promise.resolve()
    wrapper.update()
    expect(wrapper.find('p').filterWhere(p => p.text() === '100').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === '200').exists()).toBe(true)
  })

  it('Test Case 8: Gaming video click navigates to details', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    await Promise.resolve()
    wrapper.update()
    const videoLink = wrapper.find('a').at(0)
    videoLink.simulate('click', {button: 0})
    wrapper.update()
    expect(wrapper.find('Route').filterWhere(r => r.prop('path') === '/videos/:id').exists()).toBe(true)
  })

  it('Test Case 9: Gaming list items have unique keys', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Game 1', view_count: '100'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Game 2', view_count: '200'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/gaming'], true)
    await Promise.resolve()
    wrapper.update()
    const listItems = wrapper.find('li')
    expect(listItems.length).toBeGreaterThanOrEqual(2)
    const keys = listItems.map(li => li.key())
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('Test Case 10: unauthenticated / redirects to Login', () => {
    const wrapper = renderWithRouter(['/'], false)
    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.find('input[type="text"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
  })

  it('Test Case 11: authenticated / shows Home Route', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        videos: [
          {id: '1', thumbnail_url: 'thumb1.png', title: 'Home 1', view_count: '100', channel: {profile_image_url: 'profile1.png', name: 'Channel 1'}, published_at: '2022-01-01'},
          {id: '2', thumbnail_url: 'thumb2.png', title: 'Home 2', view_count: '200', channel: {profile_image_url: 'profile2.png', name: 'Channel 2'}, published_at: '2022-01-02'}
        ]
      }),
    })
    const wrapper = renderWithRouter(['/'], true)
    await Promise.resolve()
    wrapper.update()
    expect(wrapper.find('img[alt="video thumbnail"]').length).toBeGreaterThan(0)
    expect(wrapper.find('p').filterWhere(p => p.text() === 'Home 1').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === 'Channel 1').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === '100').exists()).toBe(true)
    expect(wrapper.find('p').filterWhere(p => p.text() === '2022-01-01').exists()).toBe(true)
  })
})

// More tests can be added for other cases following the same pattern.