from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('contest', '0020_remove_contest_requires_sovereign_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='contest',
            name='platform_type',
            field=models.TextField(default='Web'),
        ),
    ]
