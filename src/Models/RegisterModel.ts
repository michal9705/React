import { LoginModel } from './LoginModel';

export class RegisterModel extends LoginModel {
    email!: string;
    confirmPassword: string = '';
}
