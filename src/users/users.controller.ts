import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) {}

    // get all users (protected)
    // added error handling
    @UseGuards(JwtAuthGuard)
    @Get()
    async getALL() {
        try { 
            return await this.usersService.getALL();
        } catch (error) {
            throw new BadRequestException('Failed to fetch users'); 
        }
    }

    // get single user (protected)
    // added error handling
    @UseGuards(JwtAuthGuard)
    @Get(':id')
    async getOne(@Param('id') id: string) {
        try { 
            const user = await this.usersService.findById(+id);
            if (!user) throw new NotFoundException(`User with ID ${id} not found`); 
            return user;
        } catch (error) {
            throw error; 
        }
    }

    // create user (open - for demo)
    // added error handling
    @Post()
    async create(@Body() body: { username: string; password: string }) {
        try { 
            return await this.usersService.createUser(body.username, body.password);
        } catch (error) {
            throw new BadRequestException('Failed to create user'); 
        }
    }

    //  user protected
    // added error handling
    @UseGuards(JwtAuthGuard)
    @Put(':id')
    async update(@Param('id') id : string, @Body() body: any) {
        try { 
            const updated = await this.usersService.updateUser(+id, body);
            if (!updated) throw new NotFoundException(`User with ID ${id} not found`); 
            return updated;
        } catch (error) {
            throw error; 
        }
    }

    // delete user (protected)
    // added error handling
    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        try { 
            const deleted = await this.usersService.deleteUser(+id);
            if (!deleted) throw new NotFoundException(`User with ID ${id} not found`); 
            return { success: true };
        } catch (error) {
            throw error;
        }
    }
}
