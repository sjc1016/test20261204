import request from '@/utils/http'

/**
 * 认证接口
 *
 * 说明：调漆辅助系统接入现有 ERP 登录体系；
 * 在本地演示环境（无后端）时自动降级为本地 mock 账号，保证可独立运行。
 */

const IS_DEV = import.meta.env.DEV

/** 本地演示账号（仅开发环境兜底使用） */
const MOCK_USER: Api.Auth.UserInfo = {
  userId: 1001,
  userName: '张三',
  nickName: '张三',
  roles: ['R_SUPER'],
  buttons: [],
  email: 'zhangsan@factory.local'
}

/**
 * 登录
 * @param params 登录参数
 * @returns 登录响应
 */
export async function fetchLogin(params: Api.Auth.LoginParams) {
  try {
    return await request.post<Api.Auth.LoginResponse>({
      url: '/api/auth/login',
      params
    })
  } catch (error) {
    if (IS_DEV) {
      console.warn('[Login] 后端不可用，使用本地演示账号登录', error)
      return { token: 'local-demo-token', refreshToken: 'local-demo-refresh' }
    }
    throw error
  }
}

/**
 * 获取用户信息
 * @returns 用户信息
 */
export async function fetchGetUserInfo() {
  try {
    return await request.get<Api.Auth.UserInfo>({
      url: '/api/user/info'
    })
  } catch (error) {
    if (IS_DEV) {
      console.warn('[UserInfo] 后端不可用，使用本地演示用户信息', error)
      return MOCK_USER
    }
    throw error
  }
}
