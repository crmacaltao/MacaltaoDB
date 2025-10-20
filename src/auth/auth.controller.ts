import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService, private usersService: UsersService) {}

    @Post('register')
    // added error handling
    async register(@Body() body: { username: string; password: string }) {
        try {
            return await this.usersService.createUser(body.username, body.password);
        } catch (error) {
            throw new BadRequestException('Failed to register user');
        }
    }

    @Post('login')
    // added error handling
    async login(@Body() body: { username: string; password: string }) {
        try {
            const user = await this.authService.validateUser(body.username, body.password);
            if (!user) throw new BadRequestException('Invalid credentials');
            return this.authService.login(user);
        } catch (error) {
            throw error;
        }
    }

    @Post('logout')
    // added error handling
    async logout(@Body() body: { userId: number }) {
        try {
            return await this.authService.logout(body.userId);
        } catch (error) {
            throw new BadRequestException('Failed to logout user');
        }
    }

    @Post('refresh')
    // added error handling
    async refresh(@Body() body: { refreshToken: string }) {
        try {
            return await this.authService.refreshTokens(body.refreshToken);
        } catch (error) {
            throw new BadRequestException('Failed to refresh token');
        }
    }
}
