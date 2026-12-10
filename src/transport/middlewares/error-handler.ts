import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "../dto/product/errors.js";
import { AppError } from "../../shared/errors.js";

export function errorHandler(
    //тип unknown позначає що помилка може мати будь який тип
    error: unknown,
    _req: Request,
    res: Response<ErrorResponse>,
    next: NextFunction,
):void{
    if (res.headersSent){
        next(error)
        return
    }
    if (error instanceof AppError){
        res.status(error.status).json({message:error.message})
        return
    } 
    // Перевірка чи виявляється помилка звичайною
    // та чи є в ній рядок з типом
    if (error instanceof Error && "type" in error){
        // Перевірка чи змогли ми зчитати json-файл
        if (error.type === "entity.parse.failed"){
            res.status(400).json({message:"invalid json"})
            return
        }
        // Перевірка на тяжкість json-файлу
        if (error.type === "entity.too.large"){
            res.status(413).json({message:"request body is too large"})
        }
    }
    console.error(error)
    res.status(500).json({message:"international status server"})
}