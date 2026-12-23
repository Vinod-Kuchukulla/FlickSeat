FROM nginx
EXPOSE 80
MAINTAINER Vinod
LABEL this is the Movie Ticket Booking Platform
COPY index.html styles.css script.js /usr/share/nginx/html
