import os
import sys
import django

# Configuration du chemin vers les paramètres Django
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'autostore_backend.settings')
django.setup()

from api.models import Product, Category

def create_initial_products():
    # Créer une catégorie si elle n'existe pas
    category, created = Category.objects.get_or_create(
        name="Huiles Moteur",
        defaults={
            'description': 'Huiles moteur de différentes viscosités'
        }
    )
    
    # Liste des produits à créer
    products = [
        {
            'id': 101,
            'name': 'Huile Moteur 5W30 5L',
            'description': 'Huile moteur synthétique 5W30 - 5 litres',
            'price': 29.99,
            'stock': 10,
            'image': 'huile_5w30.jpg',
            'is_active': True
        },
        {
            'id': 102,
            'name': 'Filtre à huile',
            'description': 'Filtre à huile haute qualité',
            'price': 9.99,
            'stock': 20,
            'image': 'filtre_huile.jpg',
            'is_active': True
        },
        {
            'id': 103,
            'name': 'Plaquettes de frein avant',
            'description': 'Jeu de plaquettes de frein avant',
            'price': 49.99,
            'stock': 15,
            'image': 'plaquettes_frein.jpg',
            'is_active': True
        }
    ]
    
    # Créer ou mettre à jour les produits
    for product_data in products:
        product, created = Product.objects.update_or_create(
            id=product_data['id'],
            defaults={
                'name': product_data['name'],
                'description': product_data['description'],
                'price': product_data['price'],
                'stock': product_data['stock'],
                'category': category,
                'image': product_data['image'],
                'is_active': product_data['is_active']
            }
        )
        action = 'Créé' if created else 'Mis à jour'
        print(f"{action} le produit: {product.name}")

if __name__ == "__main__":
    print("Début du chargement des données initiales...")
    create_initial_products()
    print("Chargement des données terminé avec succès !")
