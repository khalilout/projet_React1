<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    private function authResponse(User $user, string $token, int $status = 200)
    {
        return response()->json([
            'user' => new UserResource($user),
            'api_token' => $token,
        ], $status);
    }

    public function register(Request $request)
    {
        $request->validate([
            'nom_complet' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $user = User::create([
            'nom_complet' => $request->nom_complet,
            'username' => $request->username,
            'password' => Hash::make($request->password),
        ]);

        $token = $user->generateApiToken();

        return $this->authResponse($user, $token, 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Accréditations invalides'], 401);
        }

        $token = $user->generateApiToken();

        return $this->authResponse($user, $token);
    }

    public function logout(Request $request)
    {
        $user = Auth::user();
        if ($user) {
            $user->api_token = null;
            $user->save();
        }

        return response()->json(['message' => 'Logged out']);
    }

    public function me(Request $request)
    {
        $user = Auth::user();
        return response()->json(['user' => new UserResource($user)]);
    }
}
