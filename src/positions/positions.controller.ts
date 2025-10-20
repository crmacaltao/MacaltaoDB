import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, BadRequestException, NotFoundException, Req } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('positions')
export class PositionsController {
  constructor(private positionsService: PositionsService) {}

  // Create new position (protected) with error handling
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: { position_code: string; position_name: string }, @Req() req: any) {
    try {
      const userId = req.user.userId;
      return await this.positionsService.createPosition(body.position_code, body.position_name, userId);
    } catch (error) {
      throw new BadRequestException('Failed to create position');
    }
  }

  // Get all positions (protected) with error handling
  @UseGuards(JwtAuthGuard)
  @Get()
  async getALL() {
    try {
      return await this.positionsService.getALL();
    } catch (error) {
      throw new BadRequestException('Failed to fetch positions');
    }
  }

  // Get single position (protected) with error handling
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    try {
      const position = await this.positionsService.findById(+id);
      if (!position) throw new NotFoundException(`Position with ID ${id} not found`);
      return position;
    } catch (error) {
      throw error;
    }
  }

  // Update position (protected) with error handling
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    try {
      const updated = await this.positionsService.updatePosition(+id, body);
      if (!updated) throw new NotFoundException(`Position with ID ${id} not found`);
      return updated;
    } catch (error) {
      throw error;
    }
  }

  // Delete position (protected) with error handling
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      const deleted = await this.positionsService.deletePosition(+id);
      if (!deleted) throw new NotFoundException(`Position with ID ${id} not found`);
      return { success: true };
    } catch (error) {
      throw error;
    }
  }
}
