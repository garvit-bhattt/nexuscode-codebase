import axios from 'axios'

const service = axios.create({
  baseURL: '/api',
  withCredentials: true,
  xsrfHeaderName: 'X-CSRFToken',
  xsrfCookieName: 'csrftoken'
})

function request(url, method, data, options) {
  const opts = { url, method, data, ...options }
  return service(opts).then(res => res.data).catch(err => {
    if (err.response) return err.response.data
    throw err
  })
}

export default {
  get(url, options) { return request(url, 'get', null, options) },
  post(url, data, options) { return request(url, 'post', data, options) },
  patch(url, data, options) { return request(url, 'patch', data, options) },
  delete(url, options) { return request(url, 'delete', null, options) }
}
