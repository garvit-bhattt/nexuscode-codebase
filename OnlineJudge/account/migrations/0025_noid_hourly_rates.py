from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('oj_account', '0024_rename_botglobalconfig_noidglobalconfig_and_more'),
    ]

    operations = [
        migrations.RenameField(
            model_name='noidglobalconfig',
            old_name='creation_rate_per_sec',
            new_name='creation_rate_per_hour',
        ),
        migrations.RenameField(
            model_name='noidglobalconfig',
            old_name='submission_rate_per_sec',
            new_name='submission_rate_per_hour',
        ),
    ]
