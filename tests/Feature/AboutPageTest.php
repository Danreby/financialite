<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AboutPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_about_shows_version_and_size_of_the_published_app(): void
    {
        $this->actingAs(User::factory()->create())->get(route('about'))->assertInertia(
            fn (AssertableInertia $page) => $page
                ->component('About')
                ->where('app.size', filesize(public_path('downloads/financialite.apk')))
                ->where('app.version', fn ($version) => preg_match('/^\d+\.\d+\.\d+$/', (string) $version) === 1)
        );
    }
}
