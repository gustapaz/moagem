/// <reference types="vite/client" />
declare module '*.riot' {const component:any;export default component;}
declare module '@riotjs/compiler' {export function compile(source:string,options?:{file?:string}):{code:string;map:any};}
