import {languages, type Language} from '../locale.ts'

export type Copy = readonly [string,string,string]
export const words = (en:string,hk:string,cn:string):Copy => [en,hk,cn]
export const localize = (language:Language) => (copy:Copy) => copy[languages.indexOf(language)]
export const menuTitle = words('Clock-in methods','打卡方式','打卡方式')
export const plannedLabel = words('Planned','規劃中','规划中')
export const methods = [
  {slug:'card',name:words('Card','拍卡','刷卡'),planned:false},
  {slug:'face-recognition',name:words('Face recognition','人臉識別','人脸识别'),planned:false},
  {slug:'fingerprint',name:words('Fingerprint','指紋','指纹'),planned:false},
  {slug:'gps',name:words('GPS','GPS','GPS'),planned:true},
  {slug:'wi-fi',name:words('Wi-Fi','Wi-Fi','Wi-Fi'),planned:true},
] as const
export type Method = typeof methods[number]
export type Slug = Method['slug']
