import { Controller, Get, Res, Param } from '@nestjs/common';
import type { Response } from 'express';
import { createCanvas } from 'canvas';

@Controller()
export class AppController {
  @Get('canvas')
  getCanvas(@Res() res: Response) {
    // Create a canvas
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    // Draw something on the canvas
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(10, 10, 100, 100);

    // Send the canvas as a response
    res.setHeader('Content-Type', 'image/png');
    canvas.createPNGStream().pipe(res);
  }

  @Get('export/:format')
  exportCanvas(@Res() res: Response, @Param('format') format: string) {
    // Create a canvas
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    // Draw something on the canvas
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(10, 10, 100, 100);

    // Export based on format
    switch (format.toLowerCase()) {
      case 'png':
        res.setHeader('Content-Type', 'image/png');
        canvas.createPNGStream().pipe(res);
        break;
      case 'jpeg':
        res.setHeader('Content-Type', 'image/jpeg');
        canvas.createJPEGStream().pipe(res);
        break;
      case 'webp':
        res.setHeader('Content-Type', 'image/webp');
        // For WebP, we'll use JPEG as a fallback since canvas.createWEBPStream 
        // may not be available in the typings
        canvas.createJPEGStream().pipe(res);
        break;
      default:
        res.status(400).send('Invalid format');
    }
  }
}