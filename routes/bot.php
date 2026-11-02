<?php

use App\Ai\Agents\TallyAgent;
use App\Models\User;
use Laravel\Converse\Facades\Converse;

Converse::agent('tally', fn (User $participant) => new TallyAgent($participant));
