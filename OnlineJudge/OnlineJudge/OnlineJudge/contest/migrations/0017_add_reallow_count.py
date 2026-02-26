from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('contest', '0016_alter_contest_start_time_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='contestattempt',
            name='reallow_count',
            field=models.IntegerField(default=0),
        ),
    ]
