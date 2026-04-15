"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var UsersInMemoryRepository_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersInMemoryRepository = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
let UsersInMemoryRepository = UsersInMemoryRepository_1 = class UsersInMemoryRepository {
    logger = new common_1.Logger(UsersInMemoryRepository_1.name);
    store = new Map();
    async create(data) {
        const user = {
            id: crypto.randomUUID(),
            email: data.email,
            fullName: data.fullName,
            passwordHash: data.passwordHash,
            role: data.role,
            createdAt: new Date(),
        };
        this.store.set(user.id, user);
        this.logger.log(`User created in-memory: ${user.email}`);
        return user;
    }
    async findById(id) {
        return this.store.get(id) ?? null;
    }
    async findByEmail(email) {
        for (const user of this.store.values()) {
            if (user.email === email) {
                return user;
            }
        }
        return null;
    }
    async update(id, data) {
        const existing = this.store.get(id);
        if (!existing)
            return null;
        const updated = { ...existing, ...data, updatedAt: new Date() };
        this.store.set(id, updated);
        return updated;
    }
};
exports.UsersInMemoryRepository = UsersInMemoryRepository;
exports.UsersInMemoryRepository = UsersInMemoryRepository = UsersInMemoryRepository_1 = __decorate([
    (0, common_1.Injectable)()
], UsersInMemoryRepository);
//# sourceMappingURL=users.repository.in-memory.js.map