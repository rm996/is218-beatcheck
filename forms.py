from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, SubmitField
from wtforms.validators import DataRequired, Length, EqualTo, Regexp


class RegisterForm(FlaskForm):
    username = StringField("Username", validators=[
        DataRequired(), Length(min=3, max=30),
        Regexp(r"^[a-zA-Z0-9_]+$")
    ])
    display_name = StringField("Display name", validators=[
        DataRequired(), Length(max=80)
    ])
    password = PasswordField("Password", validators=[
        DataRequired(), Length(min=8, max=128)
    ])
    confirm = PasswordField("Confirm password", validators=[
        DataRequired(), EqualTo("password")
    ])
    submit = SubmitField("Create account")


class LoginForm(FlaskForm):
    username = StringField("Username", validators=[DataRequired()])
    password = PasswordField("Password", validators=[DataRequired()])
    submit = SubmitField("Sign in")
