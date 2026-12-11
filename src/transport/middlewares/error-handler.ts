import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "../dto/product/errors.js";
import { AppError } from "../../shared/errors.js";

export function errorHandler(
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
    if (error instanceof Error && "type" in error){
        if (error.type === "entity.parse.failed"){
            res.status(400).json({message:"invalid json"})
            return
        }
        if (error.type === "entity.too.large"){
            res.status(413).json({message:"request body is too large"})
        }
    }
    console.error(error)
    res.status(500).json({message:"international status server"})
}