import { describe, expect, it } from 'vitest'

import { emailError, newPasswordError, nicknameError } from './validation'

describe('emailError', () => {
  it('이메일 형식과 255자 제한을 확인한다', () => {
    expect(emailError(' bite@example.com ')).toBe('')
    expect(emailError('bite@example')).not.toBe('')
    expect(emailError('bite example.com')).not.toBe('')
    expect(emailError(`${'a'.repeat(250)}@b.com`)).not.toBe('')
  })
})

describe('nicknameError', () => {
  it('앞뒤 공백을 뺀 2~30자만 허용한다', () => {
    expect(nicknameError(' a ')).not.toBe('')
    expect(nicknameError('국밥')).toBe('')
    expect(nicknameError('가'.repeat(31))).not.toBe('')
  })

  it('탈퇴회원_으로 시작할 수 없다', () => {
    expect(nicknameError('탈퇴회원_1')).not.toBe('')
  })
})

describe('newPasswordError', () => {
  it('영문과 숫자를 포함한 8~64자만 허용한다', () => {
    expect(newPasswordError('bite1234')).toBe('')
    expect(newPasswordError('bite123')).not.toBe('')
    expect(newPasswordError('bitebite')).not.toBe('')
    expect(newPasswordError('12345678')).not.toBe('')
    expect(newPasswordError('a1'.repeat(33))).not.toBe('')
  })
})
