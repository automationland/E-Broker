export interface JwtUser {
    userId: string;
    email: string;
    role: string;
    jti: string;
    sid: string;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
