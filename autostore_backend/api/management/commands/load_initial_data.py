from django.core.management.base import BaseCommand
from django.core.management import call_command

class Command(BaseCommand):
    help = 'Load initial data into the database'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Loading initial data...'))
        
        # Charger les produits initiaux
        call_command('loaddata', 'initial_products.json', verbosity=1)
        
        self.stdout.write(self.style.SUCCESS('Successfully loaded initial data'))
